# Approve this action, not any action

## Root cause

Approvals were attached to an ID, not to content, so the action could change between approval and execution. The agent could approve itself, approvals never expired or got used up, and nothing recorded who approved what. Human-in-the-loop was a formality.

## Fix and rationale

The reference hashes a canonical form of the action at proposal time and only executes an action with the same hash, so what runs is what the person saw. Only humans approve, approvals expire after ten minutes and are single-use, and every step is logged with the approver and the hash. This is the control OWASP recommends against excessive agency for high-impact agent actions.

## Regression checks

The lab swaps the action, changes one field, lets the agent approve itself, replays and uses a stale approval (none run), checks the audit log, then runs a properly approved action with its keys in a different order.
