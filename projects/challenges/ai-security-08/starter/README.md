# Approve this action, not any action

The lab's operations agent proposes infrastructure actions, a person approves them, and then the agent executes. In `approvalGate.cjs`, `execute(id, action)` checks only that *something* with that ID was approved, so the agent (or an injected instruction) can get approval for "scale to 4" and execute "delete the service". The agent can also approve its own proposals, and nothing is logged.

Edit `approvalGate.cjs` so that:

- `propose(action)` records a SHA-256 of the action (canonical JSON, keys sorted, so key order does not matter);
- `approve(id, human)` only works for `human.type === "human"`, once per proposal;
- `execute(id, action)` runs only if the action's hash matches the approved one, the approval is under 10 minutes old (`clock()`), and the proposal has not run before;
- `log(entry)` records proposals, approvals (with the approver and hash) and executions.

Validate your workspace with `ctf challenge validate ai-security-08`.
