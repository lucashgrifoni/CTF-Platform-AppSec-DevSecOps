# Access tiers: entitlement checks

Objective: ensure consistent **access** across product **tiers** with **entitlement** resolved on the server and **checks** repeated on every sensitive operation (not only in the presentation layer).

## Reference code (lab target)

- Related target project: `projects/lab-targets/entitlement-declared-tier-trust-lab-v1/` (read-only scenario; the main work remains in `starter/`).

## Expected evidence

- Escalation scenario by trusting tier or flags sent by the client.
- **Entitlements** model with a server-side source of truth (subscription, feature catalog, IAM policies).
- Tests that prove denial when the server does not grant the tier, regardless of the client payload.
