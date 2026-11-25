# entitlement-declared-tier-trust-lab-v1

Example of an **entitlement failure** in **access tiers**: `resolveEffectiveTierUnsafe` gives **priority** to the tier **declared** by the client — bypassing server-side **checks** and escalating to premium features.

## Usage

- Supporting reading for challenge [`business-logic-09`](../../challenges/business-logic-09/).
- The main work stays in this challenge's `starter/`.

## Files

- `src/weakEntitlements.js` — intentionally weak pattern for lab discussion.
