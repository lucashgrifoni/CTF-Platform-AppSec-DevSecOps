# order-total-invariant-bypass-lab-v1

Example of **business** with **invariants** of montante violadas: `finalezeOrderUnsafe` cobra `clientReportedTotal` without **consistency** between linhas and total — missing of **validation** server-side deterministic.

## Usage

- Supporting reading for challenge [`business-logic-10`](../../challenges/business-logic-10/).
- The main work stays in this challenge's `starter/`.

## Files

- `src/weakOrderTotals.js` — intentionally weak pattern for lab discussion.
