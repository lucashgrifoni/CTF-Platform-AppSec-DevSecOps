# A limited drop sells each unit once

The lab shop sells limited drops. `inventory.cjs` lets a cart `reserve` units for 15 minutes, then `confirm` the sale or `cancel` it. At the last drop, one pair of sneakers was sold to four people, and a bot held every hoodie by sending a negative quantity.

Edit `inventory.cjs` so that:

- a reservation takes the units immediately, so the next cart sees less stock, and is refused when there is not enough;
- quantities are positive whole numbers;
- a hold can be confirmed once, and not after it expires;
- an expired or cancelled hold gives its units back; a confirmed one does not.

`available(sku, now)` reports the units free to reserve now.

Validate your workspace with `ctf challenge validate business-logic-08`.
