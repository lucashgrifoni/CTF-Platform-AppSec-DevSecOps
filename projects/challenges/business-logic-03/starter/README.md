# Workflow bypass: step skipping

Objective: prevent bypass of mandatory steps in the business **workflow**.

## Reference code (lab target)

- Related target project: `projects/lab-targets/workflow-step-skip-lab-v1/` (read-only scenario; the main work remains in `starter/`).

## Expected approach

- Model the flow as a **server-side state machine** (transitions only with preconditions verified on the server).

## Expected evidence

- Reproduction of step skipping in the **workflow**.
- Server-side controls per step precondition aligned with the **state machine**.
- Regression test of the complete flow.
