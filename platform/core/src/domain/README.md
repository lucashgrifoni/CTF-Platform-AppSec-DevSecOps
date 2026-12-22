# Domain (`platform/core/src/domain`)

**Pure** layer: types and functions without `fs`, HTTP or processes.

- **`workshop.ts`**: workshop steps and nominal string validation.
- **`catalogFilter.ts`**, **`leaderboardAggregate.ts`**, **`dashboardBuilders.ts`**: catalog filtering, ranking and dashboard aggregation.
- **`progression.ts`**, **`activity.ts`**, **`report.ts`**, **`reportHtml.ts`**: levels and badges, activity timeline and the progress report.

Rules: nothing here imports `infrastructure/` or `cli/` / `ui/`. Future evolution: evidence invariants, policies expressed as data + a pure interpreter.
