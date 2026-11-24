# GraphQL query depth and cost limits

The order dashboard reads customer names and product summaries from a nested, in-memory schema. Several widgets can share one batch. Edit `executor.cjs` to admit only requests the service can afford.

Keep `execute(operations, onResolve?)`. The caller has already parsed and schema-checked each nonempty operation. An operation is an array of `{ field, alias?, select? }` selections. For example, the directory uses `[[{ field: "users", select: [{ field: "name" }] }]]`. A field can appear more than once under different response names.

The root field has depth 1. Allow depth up to 5 and a total of 12 field occurrences across the entire batch, inclusive. Each occurrence costs one regardless of alias or result count. Return `{ ok: false }` for an over-limit batch before any call to `onResolve`. Keep the existing success shape, aliases and data for accepted requests. Use only the parsed form and local records.

Run `ctf challenge validate api-security-16`.
