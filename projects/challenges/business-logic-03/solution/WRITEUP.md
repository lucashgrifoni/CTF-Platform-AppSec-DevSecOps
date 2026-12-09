# Checkout steps happen in order

## Root cause

`advance()` only checked that the step name was known. It never compared the step with the current state, so a client could call `confirm` first, or repeat `shipping` after paying. The payment step stored whatever the client sent, including `authorized: false` or a one-cent amount.

## Fix and rationale

The reference describes the workflow as a table of allowed transitions: each step names the only state it may follow. Anything else is refused without changing the checkout. The payment step requires an authorization for exactly the order total, and the address step requires a non-empty address. `Object.hasOwn` keeps names like `__proto__` out. On a real server the authorization result comes from the payment provider, never from the browser.

## Regression checks

The lab tries confirming from the cart and after shipping, a declined and a short payment, changing the address after payment, unknown step names and a second confirm, and runs the normal flow end to end.
