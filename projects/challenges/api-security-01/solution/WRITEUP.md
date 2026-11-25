# Return orders only to their owners

## Root cause

The lookup finds an order by ID. The debug toggle returns that order before the function checks the caller's identity.

## Fix and rationale

Remove the early return and its toggle. Compare the retrieved order's owner with the supplied user ID before returning the record. Missing orders and ownership mismatches both return `null`. A successful lookup alone grants no access.

## Regression checks

Request each order as its owner and as the other user. Also try a fictional user with no orders. Check the returned order ID as well as its owner so the function cannot pass by returning the same record every time.
