# workflow-step-skip-lab-v1

Example of **workflow bypass**: `advanceOrderUnsafe` accepts any `requestedStep` that exists in the step catalog **without** comparing with the current state of the order on the server — allows moving from `draft` directly to `shipped` (or other illegal combinations).

## Usage

- Supporting reading for challenge [`business-logic-03`](../../challenges/business-logic-03/).
- The main work stays in this challenge's `starter/`.

## Files

- `src/weakWorkflow.js` — intentionally weak pattern for lab discussion.
