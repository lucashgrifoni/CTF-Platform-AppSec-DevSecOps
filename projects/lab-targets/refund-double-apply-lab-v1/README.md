# refund-double-apply-lab-v1

Example of **refund abuse**: `applyRefundUnsafe` accumulates credits per `orderId` **without** preventing repetition, **without** eligibility **rules** and **without** a structured **audit** event — the same order can be reprocessed several times.

## Usage

- Supporting reading for challenge [`business-logic-07`](../../challenges/business-logic-07/).
- The main work stays in this challenge's `starter/`.

## Files

- `src/weakRefund.js` — intentionally weak pattern for lab discussion.
