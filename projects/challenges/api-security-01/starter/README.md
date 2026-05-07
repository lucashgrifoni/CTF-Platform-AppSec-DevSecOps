# BOLA: Object-level authorization (Fix-it)

## Scenario (lab-only, educational)

You have a local "API" function that returns orders by `orderId`. Today, any user can fetch **any** order if they know the ID.

This demonstrates **BOLA**: lack of authorization check at the object level.

## Reference code (lab target)

- Related target project: `projects/lab-targets/api-bola-lab-v1/` (read-only scenario; the fix is in `lib/orders.js` of this starter).

## Affected component

- `lib/orders.js`

## What to review

- Where `orderId` is used to fetch data
- Where an **ownership** check should exist (e.g., `order.userId === userId`)
- How to avoid insecure debug/prod "toggles"

## What you must do

1. Ensure `getOrderForUser(userId, orderId)` does **not** return orders from another user.
2. Remove/disable the insecure toggle `ALLOW_INSECURE_BOLA`.
3. Make secure behavior the default (secure-by-default).

## Acceptance criteria

- A user `u-1` cannot obtain `order-2` (which belongs to `u-2`)
- The lab test passes and the validator finds no findings

## How to validate

- `npm run ctf -- challenge start api-security-01`
- `npm run ctf -- challenge validate api-security-01`

