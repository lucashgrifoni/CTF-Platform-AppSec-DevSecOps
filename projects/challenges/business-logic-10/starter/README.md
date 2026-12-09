# An order adds up before it is charged

The lab shop's checkout builds an order in several services: the cart computes lines and subtotal, the promotion service sets the discount, the tax service adds tax. `validateOrder(order)` in `orderInvariants.cjs` is the last check before the card is charged, and today it only checks that the total is positive. A bug in one service, or a tampered request, can charge the wrong amount.

Edit `orderInvariants.cjs` so it returns `true` only when:

- every line has a positive whole quantity, a non-negative integer price and the order's currency;
- `subtotalCents` equals the sum of quantity times price;
- `discountCents` is between 0 and the subtotal;
- `taxCents` is 10% of (subtotal minus discount), rounded down;
- `totalCents` equals subtotal minus discount plus tax, and is positive.

All amounts are integer cents.

Validate your workspace with `ctf challenge validate business-logic-10`.
