# The server decides the price

The browser sends the cart as a list of `{ sku, qty, unitPrice }` lines, and `pricing.cjs` computes the total in integer cents. The finance team found orders paid at one cent per T-shirt.

Edit `pricing.cjs` so that:

- the price of each item comes from `catalog.cjs`, never from the browser;
- the quantity is a whole number from 1 to 20;
- an item that is not in the catalog, or any invalid line, refuses the whole cart (`null`).

A normal cart must still get the right total. Do not edit `catalog.cjs`: the lab uses the same list.

Validate your workspace with `ctf challenge validate business-logic-05`.
