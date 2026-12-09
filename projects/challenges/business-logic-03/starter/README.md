# Checkout steps happen in order

The lab shop's checkout (`checkout.cjs`) has three steps: `shipping`, then `payment`, then `confirm`. The browser calls `advance(checkout, step, data)` for each one.

A tester confirmed an order without ever paying, just by calling `confirm` first.

Edit `checkout.cjs` so that:

- each step is accepted only right after the previous one, and only once;
- `payment` is accepted only when it is authorized for exactly the order total;
- the shipping address cannot change after payment;
- unknown step names are refused.

A refused step returns `false` and leaves the checkout as it was. A normal checkout must still complete.

Validate your workspace with `ctf challenge validate business-logic-03`.
