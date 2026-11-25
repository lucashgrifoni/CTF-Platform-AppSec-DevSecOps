# One promotion per quote

The classroom shop quotes prices in integer cents. Edit `pricing.cjs` so a quote can use at most one coupon. Keep the existing three promotion rates. A valid quote returns its final price in cents; round the discount down before subtracting it. A quote with no coupon returns the subtotal.

Return null for an unknown coupon or any list with more than one entry, including repeats. Inputs are an array of string codes and a nonnegative integer subtotal up to one million cents. Keep the calculation local and side-effect free.

Validate your workspace with `ctf challenge validate business-logic-02`.
