# fraud-signals-unstructured-log-lab-v1

Example of poorly-implemented **fraud signals**: `logPaymentAttemptUnsafe` writes ad hoc messages (hard to aggregate) and `runVelocityChecksUnsafe` ignores history — there is no solid foundation for operational **logging** or for pattern **detection**.

## Usage

- Supporting reading for challenge [`business-logic-06`](../../challenges/business-logic-06/).
- The main work stays in this challenge's `starter/`.

## Files

- `src/weakFraudSignals.js` — intentionally weak pattern for lab discussion.
