# The server decides the price

## Root cause

`priceOrder()` multiplied the client's `unitPrice` by the client's `qty`. Both come from the request, so a customer could set any price, or add a line with a negative quantity to lower the total. Checking that the SKU exists did not help, because the price itself was never looked up.

## Fix and rationale

The reference ignores `unitPrice` and reads the price from the server catalog. Each quantity must be a safe integer from 1 to 20, and any unknown item or invalid line refuses the whole cart instead of silently skipping it. The browser may still display prices, but only the server decides what is charged.

## Regression checks

The lab sends a one-cent price, a negative, fractional and text quantity, a huge quantity and an unknown item, and checks a normal cart and a line with no client price at all. Payment amounts should also be computed again on the server from the order, never accepted from the client.
