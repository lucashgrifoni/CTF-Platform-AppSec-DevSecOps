# debit-check-then-act-race-lab-v1

Example of **race condition** in financial logic: `tryDebitUnsafe` implements **read → validate → write** in separate steps. With orders parallel, two flows can observe sufficient balance **before** of any write — **double spend** until the model becomes atomic (transactional DB, optimistic locking, idempotency keys, etc.).

## Usage

- Supporting reading for challenge [`business-logic-01`](../../challenges/business-logic-01/).
- The main work stays in this challenge's `starter/`.

## Files

- `src/weakDebit.js` — intentionally weak pattern for lab discussion.
