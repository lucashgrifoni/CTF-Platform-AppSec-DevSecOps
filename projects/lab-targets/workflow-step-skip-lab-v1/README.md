# workflow-step-skip-lab-v1

Example of a **workflow bypass**: `advanceOrderUnsafe` accepts any `requestedStep` that exists in the step catalog **without** comparing it against the order's current state on the server — which allows a jump from `draft` straight to `shipped` (or other illegal combinations).

## Usage

- Supporting reading for challenge [`business-logic-03`](../../challenges/business-logic-03/).
- The main work stays in this challenge's `starter/`.

## Files

- `src/weakWorkflow.js` — intentionally weak pattern for lab discussion.
