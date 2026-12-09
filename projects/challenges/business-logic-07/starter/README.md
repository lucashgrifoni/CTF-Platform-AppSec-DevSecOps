# Refund only what was paid, to whoever paid

The lab shop added self-service refunds. `requestRefund(order, refunds, request, now)` in `refunds.cjs` returns the refund to issue, or `null`. Within a week, finance saw refunds larger than the order, three partial refunds on one 100-euro order, and money sent to brand-new gift cards.

Edit `refunds.cjs` so a refund is issued only when:

- the amount is a positive integer number of cents, and together with earlier refunds it does not exceed `paidCents`;
- the actor is the customer who owns the order, or has the `support` role;
- the request comes within 30 days of `paidAt`;
- the money goes back to `order.paymentMethod` (a request naming another method is refused).

A normal full refund and a support agent refunding the rest of an order keep working.

Validate your workspace with `ctf challenge validate business-logic-07`.
