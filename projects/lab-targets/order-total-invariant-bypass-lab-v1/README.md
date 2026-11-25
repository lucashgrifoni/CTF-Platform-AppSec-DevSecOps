# order-total-invariant-bypass-lab-v1

Example of **business logic** with violated amount **invariants**: `finalizeOrderUnsafe` charges `clientReportedTotal` without **consistency** between the line items and the total — missing deterministic server-side **validation**.

## Usage

- Supporting reading for challenge [`business-logic-10`](../../challenges/business-logic-10/).
- The main work stays in this challenge's `starter/`.

## Files

- `src/weakOrderTotals.js` — intentionally weak pattern for lab discussion.
