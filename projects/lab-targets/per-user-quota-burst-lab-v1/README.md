# per-user-quota-burst-lab-v1

Example of weak **limits**: `tryConsumeUnitsUnsafe` trusts the `clientWindowId` to partition the counter **per user** — the client can forge a new window and ignore the real **quotas**. There is no **burst** model (e.g., token bucket); a single request can ask for many units at once.

## Usage

- Supporting reading for challenge [`business-logic-04`](../../challenges/business-logic-04/).
- The main work stays in this challenge's `starter/`.

## Files

- `src/weakQuota.js` — intentionally weak pattern for lab discussion.
