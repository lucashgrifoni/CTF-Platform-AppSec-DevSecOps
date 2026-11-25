# One promotion per quote

The starter prices each known coupon independently against the same subtotal. It silently skips unknown codes and never checks whether the collection is eligible.

The fix validates the list as a whole. An empty list preserves the price, a single known code earns the advertised rate, and any other list produces no quote. A Map keeps lookup confined to the promotion catalog. The discount is rounded down once, in cents.

Keep quote tests for repeated and distinct codes, unknown codes, the empty basket discount list and cent rounding. Change those expectations alongside any future promotion-policy change.
