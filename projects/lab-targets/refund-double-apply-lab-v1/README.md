# refund-double-apply-lab-v1

Example of **refund abuse**: `applyRefundUnsafe` sums creditos per `orderId` **without** imrequest repetition, **without** **rules** of elegibireadde and **without** event of **auditing** structured — the same order can be reprocessed varias vezes.

## Usage

- Supporting reading for challenge [`business-logic-07`](../../challenges/business-logic-07/).
- The main work stays in this challenge's `starter/`.

## Files

- `src/weakRefund.js` — intentionally weak pattern for lab discussion.
