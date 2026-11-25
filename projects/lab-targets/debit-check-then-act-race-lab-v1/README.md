# debit-check-then-act-race-lab-v1

Example of a **race condition** in financial logic: `tryDebitUnsafe` performs **read → validate → write** as separate steps. With parallel requests, two flows can both observe a sufficient balance **before** either write happens — a **double spend** stays possible until the model is made atomic (transactional DB, optimistic locking, idempotency keys, and so on).

## Usage

- Supporting reading for challenge [`business-logic-01`](../../challenges/business-logic-01/).
- The main work stays in this challenge's `starter/`.

## Files

- `src/weakDebit.js` — intentionally weak pattern for lab discussion.
